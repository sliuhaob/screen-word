$ErrorActionPreference = 'Stop'
$runtime = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319'
$metadata = Join-Path $env:WINDIR 'System32\WinMetadata'
$references = 'Foundation','Globalization','Media','Graphics','Storage' | ForEach-Object {
    "/reference:$metadata\Windows.$_.winmd"
}
& "$runtime\csc.exe" /nologo /target:exe /optimize+ /platform:x64 @references "/reference:$runtime\System.Runtime.WindowsRuntime.dll" "/reference:$runtime\System.Web.Extensions.dll" "/reference:$runtime\System.Runtime.dll" "/out:$PSScriptRoot\CaptionOcr.exe" "$PSScriptRoot\CaptionOcr.cs"
if ($LASTEXITCODE -ne 0) { throw 'Caption OCR helper compilation failed.' }
