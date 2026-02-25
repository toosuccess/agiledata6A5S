Set-Location d:\workspace\agiledata6A5S

Write-Host "Configuring git http post buffer..."
git config http.postBuffer 524288000

Write-Host "Pushing to GitHub with larger buffer..."
git push -u origin main

Write-Host "Done!"
