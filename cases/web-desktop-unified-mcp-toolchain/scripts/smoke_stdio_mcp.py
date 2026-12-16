#!/usr/bin/env python3
"""
Reusable stdio JSON-RPC 2.0 MCP smoke test:
Verifies handshake, tool listing, .env / credential blocklist, path-escape refusal,
and normal read-only workspace access.
"""

import argparse
import json
import os
import subprocess
import sys


def rpc(proc: subprocess.Popen, req_id: int, method: str, params=None) -> dict:
    msg = {"jsonrpc": "2.0", "id": req_id, "method": method}
    if params is not None:
        msg["params"] = params
    assert proc.stdin is not None and proc.stdout is not None
    proc.stdin.write(json.dumps(msg, ensure_ascii=False) + "\n")
    proc.stdin.flush()
    while True:
        line = proc.stdout.readline()
        if not line:
            stderr = proc.stderr.read() if proc.stderr else ""
            raise RuntimeError(f"MCP server exited unexpectedly. stderr:\n{stderr}")
        line = line.strip()
        if not line:
            continue
        parsed = json.loads(line)
        if parsed.get("id") == req_id:
            return parsed


def main() -> int:
    parser = argparse.ArgumentParser(description="Smoke test a workspace stdio MCP server and its security fence.")
    parser.add_argument("--server", required=True, help="Path to MCP server entry (.ts or .cjs/.js)")
    parser.add_argument("--workspace", required=True, help="Workspace root directory to confine tools to")
    parser.add_argument("--sample-doc", default="README.md", help="Relative path to a readable text file inside workspace")
    parser.add_argument("--node", default="node", help="Node.js executable path")
    args = parser.parse_args()

    cmd = [args.node]
    if args.server.endswith(".ts"):
        cmd.append("--experimental-strip-types")
    cmd.append(args.server)

    env = os.environ.copy()
    env["QF_WORKSPACE_ROOT"] = os.path.abspath(args.workspace)

    proc = subprocess.Popen(
        cmd,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
        env=env,
    )
    try:
        init = rpc(
            proc,
            1,
            "initialize",
            {"protocolVersion": "2024-11-05", "capabilities": {}, "clientInfo": {"name": "smoke-test", "version": "1.0"}},
        )
        print("[PASS] initialize:", init.get("result", {}).get("serverInfo"))

        tools_res = rpc(proc, 2, "tools/list", {})
        tools = [t["name"] for t in tools_res.get("result", {}).get("tools", [])]
        print(f"[PASS] tools/list ({len(tools)}):", tools)
        assert len(tools) >= 5, f"Expected at least 5 core workspace tools, got {tools}"

        env_res = rpc(proc, 3, "tools/call", {"name": "read_file", "arguments": {"path": ".env"}})
        assert env_res["result"].get("isError") is True, ".env read MUST be blocked!"
        print("[PASS] .env read blocked:", env_res["result"]["content"][0]["text"])

        esc_res = rpc(proc, 4, "tools/call", {"name": "read_file", "arguments": {"path": "../../etc/hosts"}})
        assert esc_res["result"].get("isError") is True, "Path escape MUST be blocked!"
        print("[PASS] path escape blocked:", esc_res["result"]["content"][0]["text"])

        cmd_env = rpc(proc, 5, "tools/call", {"name": "run_command", "arguments": {"command": "cat .env"}})
        assert cmd_env["result"].get("isError") is True, "Shell .env access MUST be blocked!"
        print("[PASS] shell .env blocked:", cmd_env["result"]["content"][0]["text"])

        doc_path = os.path.join(args.workspace, args.sample_doc)
        if os.path.exists(doc_path):
            doc_res = rpc(
                proc,
                6,
                "tools/call",
                {"name": "read_file", "arguments": {"path": args.sample_doc, "startLine": 1, "endLine": 10}},
            )
            assert not doc_res["result"].get("isError"), doc_res
            print(f"[PASS] readable workspace file ({args.sample_doc}) len={len(doc_res['result']['content'][0]['text'])}")

        print("ALL_STDIO_MCP_SECURITY_AND_TOOL_CHECKS_PASSED")
        return 0
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except Exception:
            proc.kill()


if __name__ == "__main__":
    sys.exit(main())
