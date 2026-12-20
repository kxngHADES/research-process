import 'package:flutter/material.dart';

import 'api/auth_api.dart';
import 'env.dart';

enum AuthMode { login, register }

class AuthPage extends StatefulWidget {
  const AuthPage({super.key, required this.onAuthenticated, this.api});

  final ValueChanged<AuthUser> onAuthenticated;
  final AuthApi? api;

  @override
  State<AuthPage> createState() => _AuthPageState();
}

class _AuthPageState extends State<AuthPage> {
  final TextEditingController _username = TextEditingController();
  final TextEditingController _password = TextEditingController();
  final TextEditingController _confirm = TextEditingController();

  late final AuthApi _api;
  AuthMode _mode = AuthMode.login;
  bool _pending = false;
  bool _isError = false;
  String? _message;

  @override
  void initState() {
    super.initState();
    _api = widget.api ?? AuthApi(baseUrl: Env.apiBaseUrl);
  }

  @override
  void dispose() {
    _username.dispose();
    _password.dispose();
    _confirm.dispose();
    super.dispose();
  }

  void _switchMode(AuthMode mode) {
    setState(() {
      _mode = mode;
      _password.clear();
      _confirm.clear();
      _message = null;
      _isError = false;
    });
  }

  Future<void> _submit() async {
    if (_pending) return;
    FocusScope.of(context).unfocus();

    final username = _username.text.trim();
    final password = _password.text;
    final isRegister = _mode == AuthMode.register;

    if (username.isEmpty || password.isEmpty) {
      setState(() {
        _isError = true;
        _message = 'Username and password are required.';
      });
      return;
    }
    if (isRegister) {
      if (password.length < 8) {
        setState(() {
          _isError = true;
          _message = 'Password must be at least 8 characters.';
        });
        return;
      }
      if (password != _confirm.text) {
        setState(() {
          _isError = true;
          _message = 'Passwords do not match.';
        });
        return;
      }
    }

    setState(() {
      _pending = true;
      _message = null;
    });

    try {
      if (isRegister) {
        final user = await _api.register(username, password);
        if (!mounted) return;
        _username.text = user.username;
        _password.clear();
        _confirm.clear();
        setState(() {
          _mode = AuthMode.login;
          _pending = false;
          _isError = false;
          _message = 'Account created. Sign in to continue.';
        });
      } else {
        final user = await _api.login(username, password);
        if (!mounted) return;
        setState(() => _pending = false);
        widget.onAuthenticated(user);
      }
    } on AuthException catch (error) {
      if (!mounted) return;
      setState(() {
        _pending = false;
        _isError = true;
        _message = error.message;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, constraints) {
            final isWide = constraints.maxWidth >= 900;
            if (!isWide) {
              return _buildForm(context, constraints.maxHeight);
            }

            return Row(
              children: [
                Expanded(
                  flex: 5,
                  child: Container(
                    key: const Key('auth-brand'),
                    color: theme.colorScheme.primaryContainer,
                    child: Center(
                      child: SingleChildScrollView(
                        padding: const EdgeInsets.all(48),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Icon(
                              Icons.science_outlined,
                              size: 56,
                              color: theme.colorScheme.onPrimaryContainer,
                            ),
                            const SizedBox(height: 24),
                            Text(
                              Env.appName,
                              style: theme.textTheme.displaySmall?.copyWith(
                                color: theme.colorScheme.onPrimaryContainer,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            const SizedBox(height: 12),
                            Text(
                              'Organize studies, sources, and findings from one account on every device.',
                              style: theme.textTheme.titleMedium?.copyWith(
                                color: theme.colorScheme.onPrimaryContainer,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
                Expanded(
                  flex: 4,
                  child: _buildForm(context, constraints.maxHeight),
                ),
              ],
            );
          },
        ),
      ),
    );
  }

  Widget _buildForm(BuildContext context, double maxHeight) {
    final theme = Theme.of(context);
    final isRegister = _mode == AuthMode.register;
    final bottomInset = MediaQuery.viewInsetsOf(context).bottom;
    final minHeight =
        (maxHeight - 48 - bottomInset).clamp(0.0, double.infinity).toDouble();

    return SingleChildScrollView(
      padding: EdgeInsets.fromLTRB(16, 24, 16, 24 + bottomInset),
      keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
      child: ConstrainedBox(
        constraints: BoxConstraints(minHeight: minHeight),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 440),
            child: AutofillGroup(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    isRegister ? 'Create your account' : 'Welcome back',
                    style: theme.textTheme.headlineMedium,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    isRegister
                        ? 'Register to use the same account on web, desktop, and mobile.'
                        : 'Sign in to continue your research on web, desktop, and mobile.',
                    style: theme.textTheme.bodyLarge?.copyWith(
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                  const SizedBox(height: 24),
                  TextField(
                    controller: _username,
                    enabled: !_pending,
                    textInputAction: TextInputAction.next,
                    autofillHints: const [AutofillHints.username],
                    decoration: const InputDecoration(
                      labelText: 'Username',
                      border: OutlineInputBorder(),
                      prefixIcon: Icon(Icons.person_outline),
                    ),
                  ),
                  const SizedBox(height: 16),
                  TextField(
                    controller: _password,
                    enabled: !_pending,
                    obscureText: true,
                    textInputAction: isRegister
                        ? TextInputAction.next
                        : TextInputAction.done,
                    onSubmitted: isRegister
                        ? (_) => FocusScope.of(context).nextFocus()
                        : (_) => _submit(),
                    autofillHints: [
                      isRegister
                          ? AutofillHints.newPassword
                          : AutofillHints.password,
                    ],
                    decoration: const InputDecoration(
                      labelText: 'Password',
                      border: OutlineInputBorder(),
                      prefixIcon: Icon(Icons.lock_outline),
                    ),
                  ),
                  if (isRegister) ...[
                    const SizedBox(height: 16),
                    TextField(
                      controller: _confirm,
                      enabled: !_pending,
                      obscureText: true,
                      textInputAction: TextInputAction.done,
                      onSubmitted: (_) => _submit(),
                      decoration: const InputDecoration(
                        labelText: 'Confirm password',
                        border: OutlineInputBorder(),
                        prefixIcon: Icon(Icons.lock_outline),
                      ),
                    ),
                  ],
                  if (_message != null) ...[
                    const SizedBox(height: 16),
                    _MessageBanner(message: _message!, isError: _isError),
                  ],
                  const SizedBox(height: 24),
                  FilledButton(
                    onPressed: _pending ? null : _submit,
                    style: FilledButton.styleFrom(
                      minimumSize: const Size.fromHeight(52),
                    ),
                    child: _pending
                        ? const SizedBox.square(
                            dimension: 20,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          )
                        : Text(isRegister ? 'Create account' : 'Sign in'),
                  ),
                  const SizedBox(height: 12),
                  TextButton(
                    onPressed: _pending
                        ? null
                        : () => _switchMode(
                            isRegister ? AuthMode.login : AuthMode.register),
                    child: Text(
                      isRegister
                          ? 'Already have an account? Sign in'
                          : 'Need an account? Register',
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _MessageBanner extends StatelessWidget {
  const _MessageBanner({required this.message, required this.isError});

  final String message;
  final bool isError;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final background = isError
        ? theme.colorScheme.errorContainer
        : theme.colorScheme.secondaryContainer;
    final foreground = isError
        ? theme.colorScheme.onErrorContainer
        : theme.colorScheme.onSecondaryContainer;

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(10),
      ),
      child: Text(message, style: theme.textTheme.bodyMedium?.copyWith(color: foreground)),
    );
  }
}
