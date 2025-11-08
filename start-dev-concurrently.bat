@echo off
SETLOCAL

echo ==============================
echo KILLING ALL NODE PORTS
echo ==============================

REM پورت‌های اصلی سرویس‌ها
SET PORTS=3001 3002 3003 3004 3005 3006 3007 3008 3009 3010 3011 3012 3014 3015 3016 3017 3018 3019 3020

for %%p in (%PORTS%) do (
    for /f "tokens=5" %%i in ('netstat -ano ^| findstr :%%p') do (
        echo Killing PID %%i on port %%p
        taskkill /PID %%i /F >nul 2>&1
    )
)

echo ==============================
echo STARTING ALL SERVICES WITH CONCURRENTLY
echo ==============================

REM مسیر پروژه اصلی (تغییر بده اگر نیاز)
cd /d "%~dp0"

REM اجرا با concurrently (لاگ رنگی جداگانه برای هر سرویس)
npx concurrently ^
  "npm run start:service-users" ^
  "npm run start:service-main" ^
  "npm run start:service-projects" ^
  "npm run start:service-contracts" ^
  "npm run start:service-requests" ^
  "npm run start:service-baseinfo" ^
  "npm run start:service-access" ^
  "npm run start:service-analysis" ^
  "npm run start:service-automation" ^
  "npm run start:service-bankaccount" ^
  "npm run start:service-financialresource" ^
  "npm run start:service-identity" ^
  "npm run start:service-organization" ^
  "npm run start:service-payroll" ^
  "npm run start:service-report" ^
  "npm run start:service-workflow" ^
  "npm run start:service-workmeasurement" ^
  "npm run start:service-notification" ^
  "npm --workspace=frontend run dev" ^
  -n users,main,projects,contracts,requests,baseinfo,access,analysis,automation,bankaccount,financialresource,identity,organization,payroll,report,workflow,workmeasurement,notification,frontend ^
  -c cyan,magenta,green,yellow,blue,red,white,gray,cyanBright,magentaBright,greenBright,yellowBright,blueBright,redBright,whiteBright,grayBright

echo ==============================
echo ALL SERVICES STARTED
echo ==============================
pause
