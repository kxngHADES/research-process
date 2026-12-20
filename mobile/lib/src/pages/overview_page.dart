import 'package:flutter/material.dart';

import '../env.dart';
import '../widgets/responsive_content.dart';
import '../widgets/stat_card.dart';

class OverviewPage extends StatelessWidget {
  const OverviewPage({super.key});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return ResponsiveContent(
      child: ListView(
        padding: const EdgeInsets.symmetric(vertical: 24),
        children: [
          Text('Research overview', style: theme.textTheme.headlineMedium),
          const SizedBox(height: 8),
          Text(
            'Track studies, sources, and review progress from one adaptive workspace.',
            style: theme.textTheme.bodyLarge?.copyWith(
              color: theme.colorScheme.onSurfaceVariant,
            ),
          ),
          const SizedBox(height: 24),
          LayoutBuilder(
            builder: (context, constraints) {
              final columns = constraints.maxWidth >= 900
                  ? 3
                  : constraints.maxWidth >= 520
                      ? 2
                      : 1;
              const spacing = 16.0;
              final cardWidth =
                  (constraints.maxWidth - spacing * (columns - 1)) / columns;

              return Wrap(
                spacing: spacing,
                runSpacing: spacing,
                children: [
                  SizedBox(
                    width: cardWidth,
                    child: const StatCard(
                      icon: Icons.science_outlined,
                      label: 'Active studies',
                      value: '12',
                      caption: '3 awaiting review',
                    ),
                  ),
                  SizedBox(
                    width: cardWidth,
                    child: const StatCard(
                      icon: Icons.library_books_outlined,
                      label: 'Sources collected',
                      value: '148',
                      caption: '12 added this week',
                    ),
                  ),
                  SizedBox(
                    width: cardWidth,
                    child: const StatCard(
                      icon: Icons.help_outline,
                      label: 'Open questions',
                      value: '7',
                      caption: '2 need an owner',
                    ),
                  ),
                  SizedBox(
                    width: cardWidth,
                    child: const StatCard(
                      icon: Icons.rate_review_outlined,
                      label: 'Review progress',
                      value: '68%',
                      caption: 'On track for this sprint',
                    ),
                  ),
                ],
              );
            },
          ),
          const SizedBox(height: 24),
          Card(
            margin: EdgeInsets.zero,
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Shared configuration', style: theme.textTheme.titleMedium),
                  const SizedBox(height: 4),
                  Text(
                    'Loaded from the repository .env file.',
                    style: theme.textTheme.bodySmall?.copyWith(
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                  const SizedBox(height: 16),
                  _ConfigRow(label: 'Application', value: Env.appName),
                  _ConfigRow(label: 'Environment', value: Env.appEnv),
                  _ConfigRow(label: 'API base URL', value: Env.apiBaseUrl),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ConfigRow extends StatelessWidget {
  const _ConfigRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 140,
            child: Text(
              label,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
              ),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: theme.textTheme.bodyMedium?.copyWith(
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
