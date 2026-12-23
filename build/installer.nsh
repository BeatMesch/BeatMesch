LangString BM_DESKTOP 1045 "Czy utworzyć skrót na pulpicie?"
LangString BM_DESKTOP 1033 "Create a desktop shortcut?"
LangString BM_DESKTOP 1031 "Desktop-Verknüpfung erstellen?"
LangString BM_DESKTOP 1036 "Créer un raccourci sur le bureau ?"
LangString BM_DESKTOP 3082 "¿Crear un acceso directo en el escritorio?"
LangString BM_DESKTOP 1040 "Creare un collegamento sul desktop?"
LangString BM_DESKTOP 1049 "Создать ярлык на рабочем столе?"
LangString BM_DESKTOP 1058 "Створити ярлик на робочому столі?"
!macro customInstall
  MessageBox MB_YESNO|MB_ICONQUESTION "$(BM_DESKTOP)" /SD IDYES IDNO beatmesch_bez_skrotu
    CreateShortCut "$DESKTOP\BeatMesch.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
  beatmesch_bez_skrotu:
!macroend

!macro customUnInstall
  Delete "$DESKTOP\BeatMesch.lnk"
!macroend
