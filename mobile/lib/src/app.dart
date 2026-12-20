import 'package:flutter/material.dart';

import 'adaptive_shell.dart';
import 'api/auth_api.dart';
import 'auth_page.dart';
import 'env.dart';

class ResearchProcessApp extends StatelessWidget {
  const ResearchProcessApp({super.key});

  static const Color _seed = Color(0xFF2F6F5E);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: Env.appName,
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(seedColor: _seed),
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: _seed,
          brightness: Brightness.dark,
        ),
      ),
      themeMode: ThemeMode.system,
      home: const AuthGate(),
    );
  }
}

class AuthGate extends StatefulWidget {
  const AuthGate({super.key});

  @override
  State<AuthGate> createState() => _AuthGateState();
}

class _AuthGateState extends State<AuthGate> {
  AuthUser? _user;

  @override
  Widget build(BuildContext context) {
    final user = _user;
    if (user == null) {
      return AuthPage(
        onAuthenticated: (authenticated) {
          setState(() => _user = authenticated);
        },
      );
    }

    return AdaptiveShell(
      user: user,
      onSignOut: () => setState(() => _user = null),
    );
  }
}
