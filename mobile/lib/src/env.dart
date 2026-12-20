abstract final class Env {
  static const String appName = String.fromEnvironment(
    'APP_NAME',
    defaultValue: 'Research Process',
  );
  static const String appEnv = String.fromEnvironment(
    'APP_ENV',
    defaultValue: 'development',
  );
  static const String apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:3000',
  );
  static const String apiPort = String.fromEnvironment(
    'API_PORT',
    defaultValue: '3000',
  );
}
