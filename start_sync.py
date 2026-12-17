"""Launcher for the compiled deployment: calls website_sync.main().

On the server, website_sync exists only as a compiled .pyd, so sync.bat points
here instead of at the (absent) website_sync.py source file.
"""
import website_sync

raise SystemExit(website_sync.main())