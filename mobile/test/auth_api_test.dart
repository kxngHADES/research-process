import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'package:research_process_mobile/src/api/auth_api.dart';

void main() {
  test('login parses the returned user', () async {
    final client = MockClient((request) async {
      expect(request.method, 'POST');
      expect(request.url.toString(), 'http://example.test/api/auth/login');
      final body = jsonDecode(request.body) as Map<String, dynamic>;
      expect(body['username'], 'ada');
      expect(body['password'], 'secret-password');
      return http.Response(
        jsonEncode({
          'user': {'id': 3, 'username': 'ada'},
        }),
        200,
        headers: {'content-type': 'application/json'},
      );
    });

    final api = AuthApi(baseUrl: 'http://example.test', client: client);
    final user = await api.login('ada', 'secret-password');

    expect(user.id, 3);
    expect(user.username, 'ada');
  });

  test('login surfaces API errors', () async {
    final client = MockClient((request) async {
      return http.Response(
        jsonEncode({'error': 'Invalid username or password.'}),
        401,
        headers: {'content-type': 'application/json'},
      );
    });

    final api = AuthApi(baseUrl: 'http://example.test', client: client);

    expect(
      () => api.login('ada', 'wrong'),
      throwsA(
        isA<AuthException>().having(
          (error) => error.message,
          'message',
          'Invalid username or password.',
        ),
      ),
    );
  });

  test('register trims trailing slash from base url', () async {
    final client = MockClient((request) async {
      expect(request.url.toString(), 'http://example.test/api/auth/register');
      return http.Response(
        jsonEncode({
          'user': {'id': 1, 'username': 'ada'},
        }),
        201,
        headers: {'content-type': 'application/json'},
      );
    });

    final api = AuthApi(baseUrl: 'http://example.test/', client: client);
    final user = await api.register('ada', 'long-enough-password');

    expect(user.username, 'ada');
  });
}
