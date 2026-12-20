import 'package:flutter/material.dart';

import '../widgets/responsive_content.dart';

class ActivityPage extends StatelessWidget {
  const ActivityPage({super.key});

  static const List<_ActivityItem> _items = [
    _ActivityItem(
      icon: Icons.article_outlined,
      title: 'Literature screening',
      subtitle: '42 of 60 abstracts reviewed',
      status: 'In progress',
    ),
    _ActivityItem(
      icon: Icons.fact_check_outlined,
      title: 'Extraction checklist',
      subtitle: 'Updated by the review team',
      status: 'Ready',
    ),
    _ActivityItem(
      icon: Icons.groups_outlined,
      title: 'Weekly synthesis',
      subtitle: 'Scheduled for Thursday',
      status: 'Planned',
    ),
    _ActivityItem(
      icon: Icons.insights_outlined,
      title: 'Theme clustering',
      subtitle: '5 candidate themes identified',
      status: 'Draft',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return ResponsiveContent(
      child: ListView(
        padding: const EdgeInsets.symmetric(vertical: 24),
        children: [
          Text('Activity', style: theme.textTheme.headlineMedium),
          const SizedBox(height: 8),
          Text(
            'Recent research steps and their current status.',
            style: theme.textTheme.bodyLarge?.copyWith(
              color: theme.colorScheme.onSurfaceVariant,
            ),
          ),
          const SizedBox(height: 24),
          for (final item in _items)
            Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Card(
                margin: EdgeInsets.zero,
                child: ListTile(
                  contentPadding: const EdgeInsets.symmetric(
                    horizontal: 20,
                    vertical: 8,
                  ),
                  leading: Icon(item.icon, color: theme.colorScheme.primary),
                  title: Text(item.title),
                  subtitle: Text(item.subtitle),
                  trailing: Chip(
                    label: Text(item.status),
                    visualDensity: VisualDensity.compact,
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _ActivityItem {
  const _ActivityItem({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.status,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final String status;
}
