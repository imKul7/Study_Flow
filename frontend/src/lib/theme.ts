export const THEME_STORAGE_KEY = "studyflow-theme"

export const applyStudyFlowTheme = (theme?: "dark" | "light") => {
  const savedTheme = theme || localStorage.getItem(THEME_STORAGE_KEY)
  const isDark = savedTheme === "dark"

  document.documentElement.classList.toggle("dark", isDark)
  document.body.classList.toggle("studyflow-dark", isDark)
  document.documentElement.style.colorScheme = isDark ? "dark" : "light"

  return isDark
}

export const setStudyFlowTheme = (isDark: boolean) => {
  const theme = isDark ? "dark" : "light"

  localStorage.setItem(THEME_STORAGE_KEY, theme)
  return applyStudyFlowTheme(theme)
}

export const getStudyFlowTheme = () => {
  return localStorage.getItem(THEME_STORAGE_KEY) === "dark"
}