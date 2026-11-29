# 属性ごとの強さ比較（Windows用。中身は attrall.sh と同じ。7本を同時に走らせ、30分で打ち切り）
# 使い方: powershell -ExecutionPolicy Bypass -File tools\sim\attrall.ps1 tools\sim\v3snap7.json UR 1 10 a.txt
#         python tools\sim\attrshow.py a.txt
param([string]$SN, [string]$R, [string]$LV, [string]$N, [string]$OUT)
$ErrorActionPreference = 'Stop'
$py = $null
foreach ($c in 'python', 'py') {
    $cmd = Get-Command $c -ErrorAction SilentlyContinue
    if ($cmd -and $cmd.Source -notlike '*\WindowsApps\*') { $py = $cmd.Source; break }
}
if (-not $py) { throw 'Python が見つかりません' }
$run = Join-Path $PSScriptRoot '..\run.py'
$a2 = Join-Path $PSScriptRoot 'attr2.py'
if (Test-Path $OUT) { Remove-Item $OUT }
$procs = @()
foreach ($a in 'none', 'fever', 'combo', 'crit', 'slot', 'color', 'blast') {
    $log = [IO.Path]::GetTempFileName()
    $p = Start-Process -FilePath $py -ArgumentList @("`"$run`"", "`"$a2`"", "`"$SN`"", $a, $R, $LV, $N) `
        -NoNewWindow -PassThru -RedirectStandardOutput $log -RedirectStandardError "$log.err"
    $procs += [pscustomobject]@{ P = $p; Log = $log }
}
$deadline = (Get-Date).AddSeconds(1800)
foreach ($x in $procs) {
    $left = [int][Math]::Max(0, ($deadline - (Get-Date)).TotalMilliseconds)
    if (-not $x.P.WaitForExit($left)) { $x.P.Kill() }
    Get-Content $x.Log, "$($x.Log).err" -Encoding UTF8 | Add-Content $OUT -Encoding UTF8
    Remove-Item $x.Log, "$($x.Log).err"
}
