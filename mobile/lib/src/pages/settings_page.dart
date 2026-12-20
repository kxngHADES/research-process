import 'package:flutter/material.dart';

import '../env.dart';
import '../layout.dart';
import '../widgets/responsive_content.dart';

class SettingsPage extends StatelessWidget {
  const SettingsPage({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final width = MediaQuery.sizeOf(context).width;
    final sizeClass = switch (windowSizeFor(width)) {
      WindowSize.compact => 'Compact (phone)',
      WindowSize.medium => 'Medium (tablet portrait)',
      WindowSize.expanded => 'Expanded (tablet landscape)',
    };

    return ResponsiveContent(
      child: ListView(
        padding: const EdgeInsets.symmetric(vertical: 24),
        children: [
          Text('Settings', style: theme.textTheme.headlineMedium),
          const SizedBox(height: 8),
          Text(
            'Environment values and adaptive layout details.',
            style: theme.textTheme.bodyLarge?.copyWith(
              color: theme.colorScheme.onSurfaceVariant,
            ),
          ),
          const SizedBox(height: 24),
          Card(
            margin: EdgeInsets.zero,
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.apps_outlined),
                  title: const Text('Application'),
                  subtitle: Text(Env.appName),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.tune_outlined),
                  title: const Text('Environment'),
                  subtitle: Text(Env.appEnv),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.link_outlined),
                  title: const Text('API base URL'),
                  subtitle: Text(Env.apiBaseUrl),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.settings_ethernet_outlined),
                  title: const Text('API port'),
                  subtitle: Text(Env.apiPort),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Card(
            margin: EdgeInsets.zero,
            child: ListTile(
              leading: const Icon(Icons.tablet_android_outlined),
              title: const Text('Active layout'),
              subtitle: Text('$sizeClass · ${width.round()} px wide'),
            ),
          ),
          const SizedBox(height: 16),
          Card(
            margin: EdgeInsets.zero,
            child: ListTile(
              leading: const Icon(Icons.sync_outlined),
              title: const Text('Shared environment'),
              subtitle: const Text(
                'Values come from the global .env at the repo root through --dart-define-from-file=../.env.',
              ),
            ),
          ),
        ],
      ),
    );
  }
}
