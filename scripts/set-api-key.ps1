# Simpan GEMINI_API_KEY ke .env.local dengan aman.
#
# Cara pakai:
#   1. Di halaman Google AI Studio, klik "Copy key".
#   2. Jalankan: powershell -ExecutionPolicy Bypass -File .\scripts\set-api-key.ps1
#
# Skrip akan mengambil key dari clipboard, memvalidasi bentuknya,
# dan menulisnya ke .env.local tanpa menampilkan key.

$ErrorActionPreference = "Stop"

$envPath = Join-Path $PSScriptRoot "..\.env.local"

$raw = (Get-Clipboard -Raw)
if ($null -eq $raw) { $raw = "" }
$key = $raw.Trim()

if ([string]::IsNullOrWhiteSpace($key)) {
  Write-Host "Clipboard kosong." -ForegroundColor Red
  Write-Host "Klik 'Copy key' di halaman AI Studio dulu, lalu jalankan skrip ini lagi." -ForegroundColor Yellow
  exit 1
}

# Buang tanda kutip pembungkus jika ada.
$key = $key.Trim('"').Trim("'")

# Key Gemini bisa berformat lama (AIza...) atau baru (AQ.*).
if ($key -notmatch '^(AIza[0-9A-Za-z_\-]{30,}|AQ\.[0-9A-Za-z_\-\.]{40,})$') {
  Write-Host "Isi clipboard sepertinya BUKAN API key Gemini." -ForegroundColor Red
  Write-Host ("Diagnosa: panjang {0} karakter, diawali '{1}'." -f $key.Length, $key.Substring(0, [Math]::Min(6, $key.Length))) -ForegroundColor Yellow
  Write-Host "Pastikan kamu mengklik 'Copy key', bukan menyalin teks lain." -ForegroundColor Yellow
  exit 1
}

$content = Get-Content $envPath -Raw
if ($null -eq $content) { $content = "" }

if ($content -match '(?m)^GEMINI_API_KEY=.*$') {
  $content = [regex]::Replace($content, '(?m)^GEMINI_API_KEY=.*$', { param($m) "GEMINI_API_KEY=$key" })
} else {
  $content = $content.TrimEnd() + [Environment]::NewLine + "GEMINI_API_KEY=$key" + [Environment]::NewLine
}

[System.IO.File]::WriteAllText($envPath, $content)

Write-Host ("Berhasil. Key tersimpan ({0} karakter, diawali {1})." -f $key.Length, $key.Substring(0, 6)) -ForegroundColor Green
Write-Host "Restart dev server agar key terbaca." -ForegroundColor Cyan
