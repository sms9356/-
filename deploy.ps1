# GitHub 배포 (새 저장소 생성 + GitHub Pages 게시)
#   1) 한 번만:  gh auth login --web --git-protocol https --scopes workflow
#   2) 실행:     powershell -ExecutionPolicy Bypass -File deploy.ps1
# 다시 실행하면 바뀐 내용만 커밋해서 올립니다.
$ErrorActionPreference = 'Continue'
Set-Location $PSScriptRoot
$repo = '-'
$desc = '부장님, 퇴근하겠습니다 - 6시 전 퇴근을 위한 14개의 사투 (미니게임 100종)'

function Stop-Deploy($msg) { Write-Host ""; Write-Host "중단: $msg" -ForegroundColor Red; exit 1 }

$login = gh api user --jq .login 2>$null
if ($LASTEXITCODE -ne 0 -or -not $login) { Stop-Deploy 'GitHub 로그인이 필요합니다.  gh auth login --web --git-protocol https --scopes workflow' }
$id = gh api user --jq .id 2>$null

# 워크플로 파일(.github/workflows)을 올리려면 workflow 권한이 있어야 합니다
$scopes = (gh api -i user 2>$null | Select-String -Pattern '^x-oauth-scopes:' -CaseSensitive:$false | Select-Object -First 1)
if ($scopes -and ($scopes.ToString() -notmatch 'workflow')) { Stop-Deploy 'workflow 권한이 없습니다.  gh auth refresh --scopes workflow  를 실행한 뒤 다시 시도하세요.' }
gh auth setup-git 2>$null | Out-Null

# 커밋에는 개인 메일 대신 GitHub noreply 주소를 씁니다
git config user.name $login
git config user.email "$id+$login@users.noreply.github.com"

$ver = (Select-String -Path index.html -Pattern 'ver (\d+\.\d+)' | Select-Object -First 1).Matches[0].Groups[1].Value
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
  git commit -q -m "부장님, 퇴근하겠습니다 v$ver" -m "Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>"
  if ($LASTEXITCODE -ne 0) { Stop-Deploy '커밋에 실패했습니다.' }
}

gh repo view "$login/$repo" --json name 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) {
  Write-Host "새 저장소를 만듭니다: $login/$repo (공개)"
  gh repo create $repo --public --source . --remote origin --description $desc
  if ($LASTEXITCODE -ne 0) { Stop-Deploy '저장소를 만들지 못했습니다.' }
} else {
  git remote get-url origin 2>$null | Out-Null
  if ($LASTEXITCODE -ne 0) { git remote add origin "https://github.com/$login/$repo.git" }
}

# Pages는 gh-pages 브랜치를 서비스합니다 (워크플로가 빌드 결과를 그 브랜치에 올립니다. 이미 켜져 있으면 그대로 둡니다)
gh api -X POST "repos/$login/$repo/pages" -f "source[branch]=gh-pages" -f "source[path]=/" 2>$null | Out-Null

git push -u origin main
if ($LASTEXITCODE -ne 0) { Stop-Deploy 'push에 실패했습니다. 위 메시지를 확인하세요.' }

# 배포 워크플로가 끝날 때까지 기다립니다
Start-Sleep -Seconds 6
$run = gh run list --workflow pages.yml --limit 1 --json databaseId --jq '.[0].databaseId' 2>$null
if ($run) { gh run watch $run --exit-status; if ($LASTEXITCODE -ne 0) { Write-Host "배포 실행이 실패했습니다. 다시 돌립니다." ; gh workflow run pages.yml } }

Write-Host ""
Write-Host "저장소: https://github.com/$login/$repo"
Write-Host "게임 주소: https://$login.github.io/$repo/"
