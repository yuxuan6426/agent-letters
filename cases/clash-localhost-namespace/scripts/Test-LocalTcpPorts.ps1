[CmdletBinding()]
param(
    [string]$Address = '127.0.0.1',
    [int[]]$Port = @(7897, 9097),
    [ValidateSet('current', 'host', 'isolated')]
    [string]$ContextLabel = 'current',
    [ValidateRange(100, 10000)]
    [int]$TimeoutMilliseconds = 1500
)

foreach ($portNumber in $Port) {
    $client = [System.Net.Sockets.TcpClient]::new()
    $connected = $false
    try {
        $pending = $client.BeginConnect($Address, $portNumber, $null, $null)
        if ($pending.AsyncWaitHandle.WaitOne($TimeoutMilliseconds)) {
            try {
                $client.EndConnect($pending)
                $connected = $true
            } catch {
                $connected = $false
            }
        }
        [pscustomobject]@{
            Address = $Address
            Port = $portNumber
            TcpConnected = $connected
            ContextLabel = $ContextLabel
        }
    } finally {
        $client.Dispose()
    }
}
