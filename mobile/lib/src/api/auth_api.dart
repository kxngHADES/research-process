import 'dart:convert';

import 'package:http/http.dart' as http;

class AuthUser {
  const AuthUser({required this.id, required this.username});

  final int id;
  final String username;
}

class AuthException implements Exception {
  const AuthException(this.message);

  final String message;

  @override
  String toString() => message;
}

class AuthApi {
  AuthApi({required this.baseUrl, http.Client? client})
      : _client = client ?? http.Client();

  final String baseUrl;
  final http.Client _client;

  Future<AuthUser> register(String username, String password) {
    return _post('/api/auth/register', username, password);
  }

  Future<AuthUser> login(String username, String password) {
    return _post('/api/auth/login', username, password);
  }

  Future<AuthUser> _post(String path, String username, String password) async {
    final normalizedBase =
        baseUrl.endsWith('/') ? baseUrl.substring(0, baseUrl.length - 1) : baseUrl;

    final http.Response response;
    try {
      response = await _client
          .post(
            Uri.parse('$normalizedBase$path'),
            headers: const {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
            },
            body: jsonEncode({'username': username, 'password': password}),
          )
          .timeout(const Duration(seconds: 15));
    } on Exception {
      throw const AuthException(
        'Unable to reach the server. Check your connection and API URL.',
      );
    }

    Map<String, dynamic> data = const {};
    try {
      final decoded = jsonDecode(response.body);
      if (decoded is Map<String, dynamic>) {
        data = decoded;
      }
    } on FormatException {
      data = const {};
    }

    if (response.statusCode < 200 || response.statusCode >= 300) {
      final message = data['error'];
      throw AuthException(
        message is String && message.isNotEmpty
            ? message
            : 'Request failed (${response.statusCode}).',
      );
    }

    final user = data['user'];
    if (user is! Map<String, dynamic>) {
      throw const AuthException('Unexpected response from server.');
    }
    final id = user['id'];
    final name = user['username'];
    if (id is! int || name is! String) {
      throw const AuthException('Unexpected response from server.');
    }

    return AuthUser(id: id, username: name);
  }
}
