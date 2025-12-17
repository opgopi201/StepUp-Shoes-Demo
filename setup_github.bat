@echo off
echo Initializing Git repository...
git init
echo.
echo Adding files...
git add .
echo.
echo Committing files...
git commit -m "Initial commit"
echo.
echo Linking remote...
git branch -M main
git remote add origin https://github.com/opgopi201/StepUp-Shoes-Demo.git
echo.
echo Pushing to GitHub...
git push -u origin main
echo.
echo Done!
