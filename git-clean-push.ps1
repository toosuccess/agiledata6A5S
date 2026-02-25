Set-Location d:\workspace\agiledata6A5S

Write-Host "Removing dist-fixed and dist-new directories from git history..."

# Remove the directories from git history
git filter-branch --force --index-filter `
    "git rm -rf --cached --ignore-unmatch dist-fixed/ dist-new/ dist-electron/" `
    --prune-empty --tag-name-filter cat -- --all

Write-Host "Cleaning up..."
git for-each-ref --format="delete %(refname)" refs/original | git update-ref --stdin
git reflog expire --expire=now --all
git gc --prune=now --aggressive

Write-Host "Pushing to GitHub..."
git push -u origin main --force

Write-Host "Done!"
