@echo off
chcp 65001 >nul

echo Encerrando o servico de publicacao...
taskkill /FI "WINDOWTITLE eq Publicar - Servidor MCP*" /T /F >nul 2>nul
taskkill /FI "WINDOWTITLE eq Publicar - Tunel*" /T /F >nul 2>nul
taskkill /IM cloudflared.exe /F >nul 2>nul

echo Pronto. O servico local foi encerrado.
pause
