Set-Location d:\workspace\agiledata6A5S

Write-Host "Removing existing .git directory..."
Remove-Item -Recurse -Force .git

Write-Host "Initializing new git repository..."
git init

Write-Host "Configuring git..."
git config user.name "toosuccess"
git config user.email "toosuccess@users.noreply.github.com"

Write-Host "Adding remote..."
git remote add origin https://github.com/toosuccess/agiledata6A5S.git

Write-Host "Adding files..."
git add .

Write-Host "Committing..."
git commit -m "Initial commit: AgileData Dashboard System

- Frontend: Vue 3 + Vite + Element Plus
- Backend: Spring Boot 2.7.15 + MyBatis Plus
- Features: Personal dashboard, Team load, Requirements progress, Gantt chart"

Write-Host "Creating main branch..."
git branch -M main

Write-Host "Pushing to GitHub..."
git push -u origin main --force

Write-Host "Done!"
