@echo off
chcp 65001 >nul
cd /d d:\workspace\agiledata6A5S

echo Committing code...
git commit -m "Initial commit: AgileData Dashboard System"

echo Creating main branch...
git branch -M main

echo Pushing to GitHub...
git push -u origin main

echo Done!
pause
