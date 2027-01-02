$ErrorActionPreference = "Continue"
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$work = "C:\amostra"; New-Item -ItemType Directory -Force $work, C:\telas | Out-Null
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type @"
using System; using System.Runtime.InteropServices;
[ComImport, Guid("73db1241-1e85-4581-8e4f-a81e1d0f8c57"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAttachmentExecute {
  void SetClientTitle([MarshalAs(UnmanagedType.LPWStr)] string t); void SetClientGuid(ref Guid g);
  void SetLocalPath([MarshalAs(UnmanagedType.LPWStr)] string p); void SetFileName([MarshalAs(UnmanagedType.LPWStr)] string n);
  void SetSource([MarshalAs(UnmanagedType.LPWStr)] string s); void SetReferrer([MarshalAs(UnmanagedType.LPWStr)] string r);
  [PreserveSig] int CheckPolicy(); void Prompt(IntPtr h, int p, out int a); [PreserveSig] int Save();
}
[ComImport, Guid("4125dd96-e03a-4103-8f70-e0597d803b9c")] class AttachmentServices {}
public static class Baixado {
  // O mesmo aviso que um navegador dá ao Windows quando um download termina: é aí que o antivírus confere.
  public static string Save(string path, string url) {
    var a = (IAttachmentExecute)new AttachmentServices(); var g = Guid.NewGuid();
    a.SetClientGuid(ref g); a.SetLocalPath(path); a.SetSource(url);
    return "0x" + a.Save().ToString("X8");
  }
}
"@
function Run($file, $arguments, $seconds = 60) {
  $info = [Diagnostics.ProcessStartInfo]::new($file, $arguments); $info.UseShellExecute = $false
  $clock = [Diagnostics.Stopwatch]::StartNew()
  try { $x = [Diagnostics.Process]::Start($info) } catch { return "NÃO ABRIU: $($_.Exception.InnerException.Message)" }
  if (-not $x.WaitForExit($seconds * 1000)) { $x.Kill(); return "TRAVOU depois de $seconds s" }
  "saída {0}, {1:n0} ms" -f $x.ExitCode, $clock.Elapsed.TotalMilliseconds
}
function Foto($nome) {
  $b = [Windows.Forms.Screen]::PrimaryScreen.Bounds; $bmp = [Drawing.Bitmap]::new($b.Width, $b.Height)
  $g = [Drawing.Graphics]::FromImage($bmp); $g.CopyFromScreen($b.Location, [Drawing.Point]::Empty, $b.Size); $g.Dispose(); $bmp.Save("C:\telas\$nome.png"); $bmp.Dispose()
}
"== Defender"
foreach ($e in (Get-MpPreference).ExclusionPath) { Remove-MpPreference -ExclusionPath $e }
Set-MpPreference -DisableRealtimeMonitoring $false -DisableBehaviorMonitoring $false -DisableIOAVProtection $false -DisableBlockAtFirstSeen $false -MAPSReporting Advanced -CloudBlockLevel High -CloudExtendedTimeout 50 -SubmitSamplesConsent SendSafeSamples -PUAProtection Enabled
$mp = (Get-ChildItem "C:\ProgramData\Microsoft\Windows Defender\Platform\*\MpCmdRun.exe" -ErrorAction SilentlyContinue | Sort-Object FullName | Select-Object -Last 1).FullName
if (-not $mp) { $mp = "C:\Program Files\Windows Defender\MpCmdRun.exe" }
& $mp -SignatureUpdate | Select-Object -Last 1
for ($i = 0; $i -lt 30 -and -not ((Get-MpComputerStatus).RealTimeProtectionEnabled -and (Get-MpComputerStatus).IoavProtectionEnabled); $i++) { Start-Sleep 2 }
& $mp -ValidateMapsConnection | Select-Object -Last 1
Get-MpComputerStatus | Format-List RealTimeProtectionEnabled, AntivirusSignatureVersion, BehaviorMonitorEnabled, IoavProtectionEnabled | Out-String

"== Um arquivo de teste de antivírus, para saber se a conferência funciona"
$eicar = 'X5O!P%@AP[4\PZX54(P^)7CC)7}$' + 'EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*'
try { [IO.File]::WriteAllText("$work\eicar.com", $eicar); [Baixado]::Save("$work\eicar.com", "https://duckinstaller.vercel.app/eicar.com") } catch { "bloqueado: $($_.Exception.Message)" }
Start-Sleep 3; "sobrou: $(Test-Path "$work\eicar.com")"; Remove-Item "$work\eicar.com" -ErrorAction SilentlyContinue

"== Duck antigo"
$velho = "$work\duck-0.2.0.exe"
Invoke-WebRequest "https://raw.githubusercontent.com/juancerqueiramiranda/duck/7c23019bdc6c628e3e36e9441a3c967dfbe3df8d/public/Duck-Setup.exe" -OutFile $velho
"0.2.0: instalar, $(Run $velho "/S")"
function Gera($duck, $nome) {
  # Um arquivo que o Defender nunca viu, como no dia em que uma versão nova sai.
  $dir = "C:\gera-$nome"; New-Item -ItemType Directory -Force "$dir\app" | Out-Null
  Copy-Item $duck "$dir\app\duck.exe"; Copy-Item "$PSScriptRoot\logo-solta.png" $dir; Copy-Item "$PSScriptRoot\duck.ico" "$dir\icone.ico"
  $json = Get-Content "$PSScriptRoot\duck-app.json" -Raw | ConvertFrom-Json; $json.version = "0.9.$(Get-Random -Maximum 60000)"
  [IO.File]::WriteAllText("$dir\duck.json", ($json | ConvertTo-Json -Depth 6))
  [void](Run $duck "gerar $dir\duck.json -o $work\$nome.exe")
}
$duck = "$env:LOCALAPPDATA\Duck\duck.exe"
1..3 | ForEach-Object { Gera $duck "inedito-velho-$_" }
New-Item -ItemType Directory -Force C:\gerar | Out-Null
Invoke-WebRequest "https://github.com/juancerqueiramiranda/commitly/releases/download/v0.4.1/Commitly-Setup.exe" -OutFile "$work\commitly-0.4.1.exe"
"commitly: instalar, $(Run "$work\commitly-0.4.1.exe" "/S")"
Copy-Item "$env:LOCALAPPDATA\Commitly\commitly.exe", "$PSScriptRoot\duck.json", "$PSScriptRoot\logo.png", "$PSScriptRoot\icone.ico", "$PSScriptRoot\barra.jpg" C:\gerar\
1..3 | ForEach-Object { "0.2.0: gerar, $(Run $duck "gerar C:\gerar\duck.json -o C:\gerar\velho.exe")" }

"== Duck novo"
Copy-Item "$PSScriptRoot\duck-0.3.0.exe" $work
"0.3.0: atualizar, $(Run "$work\duck-0.3.0.exe" "/S")"
Get-ChildItem "$env:LOCALAPPDATA\Duck" | ForEach-Object { "   {0} {1}" -f $_.Name, $_.Length }
1..3 | ForEach-Object { Gera $duck "inedito-novo-$_" }
$json = Get-Content C:\gerar\duck.json -Raw | ConvertFrom-Json; $json | Add-Member bar "barra.jpg" -Force
[IO.File]::WriteAllText("C:\gerar\duck.json", ($json | ConvertTo-Json -Depth 6))
1..3 | ForEach-Object { "0.3.0: gerar com barra .jpg, $(Run $duck "gerar C:\gerar\duck.json -o $work\teste-novo.exe")" }

"== Conferência do download, como no navegador"
foreach ($f in Get-ChildItem $work -Filter *.exe) {
  $t = [Diagnostics.Stopwatch]::StartNew()
  $r = [Baixado]::Save($f.FullName, "https://duckinstaller.vercel.app/Duck-Setup.exe")
  "{0} ({1} bytes): {2} em {3} ms, continua no lugar: {4}" -f $f.Name, $f.Length, $r, $t.ElapsedMilliseconds, (Test-Path $f.FullName)
}
Start-Sleep 20
"== Varredura"
foreach ($f in Get-ChildItem $work -Filter *.exe) { "$($f.Name): $((& $mp -Scan -ScanType 3 -File $f.FullName -DisableRemediation | Select-Object -Last 1))" }
Get-ChildItem $work -Filter *.exe | Unblock-File

"== Instalar: tempos"
foreach ($n in "duck-0.2.0", "duck-0.3.0") {
  if (Test-Path "$env:LOCALAPPDATA\Duck\uninstall.exe") { [void](Run "$env:LOCALAPPDATA\Duck\uninstall.exe" "/S"); Start-Sleep 2 }
  1..4 | ForEach-Object { "{0}: {1}" -f $n, (Run "$work\$n.exe" "/S") }
}
"== App aberto durante a atualização"
"instalar o teste: $(Run "$work\teste-novo.exe" "/S")"
Get-ChildItem "$env:LOCALAPPDATA\Teste" | ForEach-Object { "   {0} {1}" -f $_.Name, $_.Length }
$app = Start-Process "$env:LOCALAPPDATA\Teste\commitly.exe" -PassThru; Start-Sleep 8
"aberto: $(-not $app.HasExited)"
"atualizar com ele aberto: $(Run "$work\teste-novo.exe" "/S")"
$app.Refresh(); "fechou: $($app.HasExited)"
"== Telas"
$x = [Diagnostics.Process]::Start([Diagnostics.ProcessStartInfo]::new("$work\duck-0.3.0.exe")); Start-Sleep 4; Foto "instalador"; if (-not $x.HasExited) { $x.Kill() }
$x = [Diagnostics.Process]::Start([Diagnostics.ProcessStartInfo]::new("$work\teste-novo.exe")); Start-Sleep 4; [Windows.Forms.SendKeys]::SendWait("{ENTER}"); Start-Sleep -Milliseconds 1300; Foto "barra"; if (-not $x.HasExited) { $x.Kill() }
$x = Start-Process $duck -ArgumentList "$env:LOCALAPPDATA\Teste\commitly.exe" -PassThru; Start-Sleep 4; Foto "duck"; if (-not $x.HasExited) { $x.Kill() }
"== Desinstalar"
foreach ($d in "Duck", "Teste", "Commitly") { "{0}: {1}" -f $d, (Run "$env:LOCALAPPDATA\$d\uninstall.exe" "/S"); Start-Sleep 1; "   sobrou a pasta: $(Test-Path "$env:LOCALAPPDATA\$d")" }
Start-Sleep 15
"== Detecções"
Get-MpThreatDetection | Format-List ThreatID, InitialDetectionTime, ProcessName, Resources, ActionSuccess | Out-String
Get-MpThreat | Format-List ThreatName, SeverityID, Resources | Out-String
"fim"
exit 0
