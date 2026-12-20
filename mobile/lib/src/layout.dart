enum WindowSize { compact, medium, expanded }

WindowSize windowSizeFor(double width) {
  if (width >= 1000) return WindowSize.expanded;
  if (width >= 600) return WindowSize.medium;
  return WindowSize.compact;
}
