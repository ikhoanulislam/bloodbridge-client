# Read-only smoke checks. No credentials or writes. Start both servers before use.
param([string]$ClientUrl='http://localhost:3000',[string]$ApiUrl='http://localhost:5000')
$ErrorActionPreference='Stop'
$failed=0
function Check-Http([string]$Url,[int]$Expected) {
  try { $result=Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 25 -ErrorAction Stop; $code=[int]$result.StatusCode }
  catch { if ($_.Exception.Response) { $code=[int]$_.Exception.Response.StatusCode } else { $code=0 } }
  if ($code -eq $Expected) { Write-Host "PASS $Expected $Url" -ForegroundColor Green }
  else { Write-Host "FAIL expected $Expected, got $code $Url" -ForegroundColor Red; $script:failed++ }
}
$clientBase=$ClientUrl.TrimEnd('/')
$apiBase=$ApiUrl.TrimEnd('/')
foreach($route in @('/','/login','/register','/search-donors','/donation-requests','/dashboard','/dashboard/profile','/funding')) { Check-Http ($clientBase+$route) 200 }
foreach($route in @('/api/health','/api/requests','/api/donors')) { Check-Http ($apiBase+$route) 200 }
foreach($route in @('/api/profile','/api/requests/mine','/api/requests/manage','/api/admin/users','/api/admin/contact-messages','/api/funding/community','/api/dashboard/stats')) { Check-Http ($apiBase+$route) 401 }
if($failed){throw "$failed smoke checks failed."}
Write-Host 'Read-only smoke checks passed. Authenticated role and refresh checks remain manual.' -ForegroundColor Green