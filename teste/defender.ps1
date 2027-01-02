$ErrorActionPreference = "Continue"
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$work = "C:\amostra"; New-Item -ItemType Directory -Force $work | Out-Null
# Direto, sem passar pela janela "Deseja abrir este arquivo?" que o Windows mostra no que veio da internet.
function Run($file, $arguments, $seconds = 60) {
  $info = [Diagnostics.ProcessStartInfo]::new($file, $arguments); $info.UseShellExecute = $false
  $clock = [Diagnostics.Stopwatch]::StartNew()
  try { $x = [Diagnostics.Process]::Start($info) } catch { "NÃO ABRIU: $($_.Exception.InnerException.Message)"; return }
  if (-not $x.WaitForExit($seconds * 1000)) { $x.Kill(); "TRAVOU depois de $seconds s"; return }
  "saída {0}, {1:n0} ms" -f $x.ExitCode, $clock.Elapsed.TotalMilliseconds
}
"== Defender"
Get-Service WinDefend, wscsvc -ErrorAction SilentlyContinue | Format-Table Name, Status, StartType | Out-String
Set-MpPreference -ExclusionPath @() -ErrorAction SilentlyContinue
$p = Get-MpPreference; "exclusões: $($p.ExclusionPath -join ', ')"
foreach ($e in $p.ExclusionPath) { Remove-MpPreference -ExclusionPath $e }
"exclusões agora: $((Get-MpPreference).ExclusionPath -join ', ')"
Set-MpPreference -DisableRealtimeMonitoring $false -MAPSReporting Advanced -CloudBlockLevel High -CloudExtendedTimeout 50 -SubmitSamplesConsent SendSafeSamples -PUAProtection Enabled -DisableBlockAtFirstSeen $false -DisableBehaviorMonitoring $false -DisableIOAVProtection $false -DisableScriptScanning $false
$mp = (Get-ChildItem "C:\ProgramData\Microsoft\Windows Defender\Platform\*\MpCmdRun.exe" -ErrorAction SilentlyContinue | Sort-Object FullName | Select-Object -Last 1).FullName
if (-not $mp) { $mp = "C:\Program Files\Windows Defender\MpCmdRun.exe" }
& $mp -SignatureUpdate | Select-Object -Last 2
& $mp -ValidateMapsConnection
Get-MpComputerStatus | Format-List AMRunningMode, RealTimeProtectionEnabled, AntivirusSignatureVersion, AMEngineVersion, BehaviorMonitorEnabled, IoavProtectionEnabled | Out-String

"== Baixar"
$raw = "https://raw.githubusercontent.com/juancerqueiramiranda/duck"
$files = [ordered]@{
  "duck-0.1.0.exe" = "$raw/e641e75c8de943a31e88224b2cf93324adcaf0f8/public/Duck-Setup.exe"
  "duck-0.2.0.exe" = "$raw/7c23019bdc6c628e3e36e9441a3c967dfbe3df8d/public/Duck-Setup.exe"
  "commitly-0.4.1.exe" = "https://github.com/juancerqueiramiranda/commitly/releases/download/v0.4.1/Commitly-Setup.exe"
}
foreach ($f in $files.GetEnumerator()) {
  Invoke-WebRequest $f.Value -OutFile "$work\$($f.Key)"
  Set-Content "$work\$($f.Key)" -Stream Zone.Identifier "[ZoneTransfer]`r`nZoneId=3`r`nHostUrl=$($f.Value)"
}
Get-ChildItem "$PSScriptRoot\*.exe" -ErrorAction SilentlyContinue | Copy-Item -Destination $work
Get-ChildItem $work | ForEach-Object { "{0} {1}" -f $_.Name, $_.Length }

"== Varredura"
foreach ($f in Get-ChildItem $work) {
  "--- $($f.Name)"
  & $mp -Scan -ScanType 3 -File $f.FullName -DisableRemediation | Out-String
}

"== Instalar com a proteção ligada"
foreach ($f in Get-ChildItem $work) {
  $name = if ($f.Name -like "commitly*") { "Commitly" } else { "Duck" }
  "{0}: {1}" -f $f.Name, (Run $f.FullName "/S")
  "{0}: de novo, {1}" -f $f.Name, (Run $f.FullName "/S")
  Get-ChildItem "$env:LOCALAPPDATA\$name" | ForEach-Object { "   {0} {1}" -f $_.Name, $_.Length }
  Copy-Item "$env:LOCALAPPDATA\$name\uninstall.exe" "$work\tira-$($f.Name)" -ErrorAction SilentlyContinue
  Start-Sleep 5
}
"== Varredura do que foi instalado"
foreach ($d in "Duck", "Commitly") { & $mp -Scan -ScanType 3 -File "$env:LOCALAPPDATA\$d" -DisableRemediation | Out-String }

"== Abrir o Duck e gerar um instalador"
$duck = "$env:LOCALAPPDATA\Duck\duck.exe"
1..4 | ForEach-Object {
  $clock = [Diagnostics.Stopwatch]::StartNew()
  $app = Start-Process $duck -PassThru
  while (-not $app.MainWindowHandle -and $clock.ElapsedMilliseconds -lt 15000) { Start-Sleep -Milliseconds 5; $app.Refresh() }
  "janela do Duck em {0} ms, {1:n1} MB de memória" -f $clock.ElapsedMilliseconds, ($app.WorkingSet64 / 1MB)
  Stop-Process $app
}
New-Item -ItemType Directory -Force C:\gerar | Out-Null
Copy-Item "$env:LOCALAPPDATA\Commitly\commitly.exe" C:\gerar\
Copy-Item "$PSScriptRoot\duck.json", "$PSScriptRoot\logo.png", "$PSScriptRoot\icone.ico" C:\gerar\
1..3 | ForEach-Object {
  "gerar: {0}, {1} bytes" -f (Run $duck "gerar C:\gerar\duck.json -o C:\gerar\Teste-Setup.exe"), (Get-Item C:\gerar\Teste-Setup.exe -ErrorAction SilentlyContinue).Length
}
& $mp -Scan -ScanType 3 -File C:\gerar\Teste-Setup.exe -DisableRemediation | Out-String
foreach ($d in "Duck", "Commitly") { "tirar o {0}: {1}" -f $d, (Run "$env:LOCALAPPDATA\$d\uninstall.exe" "/S") }
Start-Sleep 20
"== Detecções"
Get-MpThreatDetection | Format-List ThreatID, InitialDetectionTime, ProcessName, Resources, ActionSuccess | Out-String
Get-MpThreat | Format-List ThreatName, SeverityID, Resources | Out-String
Get-WinEvent -LogName "Microsoft-Windows-Windows Defender/Operational" -MaxEvents 60 -ErrorAction SilentlyContinue | Where-Object Id -In 1006,1007,1015,1116,1117,1121,1122 | Format-List Id, TimeCreated, Message | Out-String
"fim"
exit 0
