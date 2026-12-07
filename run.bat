@echo off
setlocal
cd /d "%~dp0"
if "%SERVER_PORT%"=="" set SERVER_PORT=8080
if "%SPRING_PROFILES_ACTIVE%"=="" set SPRING_PROFILES_ACTIVE=default
echo Building React + Tailwind frontend...
pushd frontend
call npm run build
if errorlevel 1 exit /b 1
popd
echo Starting Spring Boot + SQL backend on http://localhost:%SERVER_PORT% (profile=%SPRING_PROFILES_ACTIVE%) ...
cd backend
call "C:\Users\pc\.m2\wrapper\dists\apache-maven-3.9.16-bin\5grr65jo27hi51sujmtcldfovl\apache-maven-3.9.16\bin\mvn.cmd" spring-boot:run
