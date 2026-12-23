!macro customInstall
  MessageBox MB_YESNO|MB_ICONQUESTION "Czy utworzyć skrót na pulpicie?" /SD IDYES IDNO beatmesch_bez_skrotu
    CreateShortCut "$DESKTOP\BeatMesch.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
  beatmesch_bez_skrotu:
!macroend

!macro customUnInstall
  Delete "$DESKTOP\BeatMesch.lnk"
!macroend
