@echo off
cd /d "%~dp0"
set SYNC_FAST_INTERVAL_HOURS=336
set SYNC_SLOW_INTERVAL_HOURS=720
echo Starting TF Website Sync Scheduler...
echo   fast tier (News + Opportunities): every 2 weeks (336 h)
echo   slow tier (everything else):      every ~1 month (720 h)
echo First check of both tiers runs immediately, then on schedule.
echo Keep this window open. Closing it stops the checking.
echo.
venv\Scripts\python.exe website_sync.py --schedule
echo.
echo Scheduler stopped.
pause