import 'package:flutter/material.dart';

import 'api/auth_api.dart';
import 'env.dart';
import 'layout.dart';
import 'pages/activity_page.dart';
import 'pages/overview_page.dart';
import 'pages/settings_page.dart';

class AdaptiveShell extends StatefulWidget {
  const AdaptiveShell({super.key, this.user, this.onSignOut});

  final AuthUser? user;
  final VoidCallback? onSignOut;

  @override
  State<AdaptiveShell> createState() => _AdaptiveShellState();
}

class _AdaptiveShellState extends State<AdaptiveShell> {
  int _selectedIndex = 0;

  static const List<NavigationDestination> _barDestinations = [
    NavigationDestination(
      icon: Icon(Icons.dashboard_outlined),
      selectedIcon: Icon(Icons.dashboard),
      label: 'Overview',
    ),
    NavigationDestination(
      icon: Icon(Icons.timeline_outlined),
      selectedIcon: Icon(Icons.timeline),
      label: 'Activity',
    ),
    NavigationDestination(
      icon: Icon(Icons.settings_outlined),
      selectedIcon: Icon(Icons.settings),
      label: 'Settings',
    ),
  ];

  static const List<NavigationRailDestination> _railDestinations = [
    NavigationRailDestination(
      icon: Icon(Icons.dashboard_outlined),
      selectedIcon: Icon(Icons.dashboard),
      label: Text('Overview'),
    ),
    NavigationRailDestination(
      icon: Icon(Icons.timeline_outlined),
      selectedIcon: Icon(Icons.timeline),
      label: Text('Activity'),
    ),
    NavigationRailDestination(
      icon: Icon(Icons.settings_outlined),
      selectedIcon: Icon(Icons.settings),
      label: Text('Settings'),
    ),
  ];

  static const List<Widget> _pages = [
    OverviewPage(),
    ActivityPage(),
    SettingsPage(),
  ];

  void _select(int index) {
    if (index == _selectedIndex) return;
    setState(() => _selectedIndex = index);
  }

  @override
  Widget build(BuildContext context) {
    final user = widget.user;

    return LayoutBuilder(
      builder: (context, constraints) {
        final size = windowSizeFor(constraints.maxWidth);
        final isCompact = size == WindowSize.compact;
        final page = _pages[_selectedIndex];

        return Scaffold(
          appBar: AppBar(
            title: Text(Env.appName),
            actions: [
              if (user != null && !isCompact)
                Padding(
                  padding: const EdgeInsets.only(left: 8),
                  child: Center(
                    child: Text(
                      user.username,
                      style: Theme.of(context).textTheme.labelLarge,
                    ),
                  ),
                ),
              if (widget.onSignOut != null)
                IconButton(
                  onPressed: widget.onSignOut,
                  icon: const Icon(Icons.logout),
                  tooltip: 'Sign out',
                ),
              if (!isCompact)
                const Padding(
                  padding: EdgeInsets.only(right: 16),
                  child: Center(child: _EnvironmentChip()),
                ),
            ],
          ),
          body: SafeArea(
            child: isCompact
                ? page
                : Row(
                    children: [
                      NavigationRail(
                        extended: size == WindowSize.expanded,
                        labelType: size == WindowSize.expanded
                            ? NavigationRailLabelType.none
                            : NavigationRailLabelType.all,
                        selectedIndex: _selectedIndex,
                        onDestinationSelected: _select,
                        leading: const Padding(
                          padding: EdgeInsets.symmetric(vertical: 16),
                          child: Icon(Icons.science_outlined),
                        ),
                        destinations: _railDestinations,
                      ),
                      const VerticalDivider(width: 1),
                      Expanded(child: page),
                    ],
                  ),
          ),
          bottomNavigationBar: isCompact
              ? NavigationBar(
                  selectedIndex: _selectedIndex,
                  onDestinationSelected: _select,
                  destinations: _barDestinations,
                )
              : null,
        );
      },
    );
  }
}

class _EnvironmentChip extends StatelessWidget {
  const _EnvironmentChip();

  @override
  Widget build(BuildContext context) {
    return Chip(
      avatar: const Icon(Icons.circle, size: 12),
      label: Text(Env.appEnv),
      visualDensity: VisualDensity.compact,
    );
  }
}
