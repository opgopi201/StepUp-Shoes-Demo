@echo off
echo Configuring Git...
git init
git add .
git commit -m "Force push update"
git branch -M main
:: Remove origin if it exists to avoid errors
git remote remove origin
git remote add origin https://github.com/opgopi201/StepUp-Shoes-Demo.git
echo.
echo Pushing to GitHub (Forcing overwrite)...
git push -u origin main --force
echo.
echo Done!
pause
