import 'dart:convert';
import 'dart:io';

class FitFlowTrainerApiException implements Exception {
  final String message;
  final int? statusCode;
  final bool isNetworkError;

  const FitFlowTrainerApiException(
    this.message, {
    this.statusCode,
    this.isNetworkError = false,
  });

  @override
  String toString() => message;
}

class FitFlowTrainerApiClient {
  FitFlowTrainerApiClient._();
  static final FitFlowTrainerApiClient instance = FitFlowTrainerApiClient._();

  static const String baseUrl = String.fromEnvironment(
    'FITFLOW_API_URL',
    defaultValue: 'http://10.0.2.2:4000/api/v1',
  );

  String? accessToken;
  String? refreshToken;
  String? activeTenantId;
  Map<String, dynamic>? currentUser;

  bool get isAuthenticated => accessToken != null && accessToken!.isNotEmpty;

  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    final res = await _request(
      method: 'POST',
      path: '/auth/login',
      skipAuth: true,
      body: {
        'email': email.trim(),
        'password': password,
        'deviceName': 'FitFlow Trainer Flutter App',
      },
    );
    final data = res['data'] as Map<String, dynamic>;
    accessToken = data['accessToken'] as String?;
    refreshToken = data['refreshToken'] as String?;
    currentUser = data['user'] as Map<String, dynamic>?;
    activeTenantId = currentUser?['activeTenantId'] as String?;
    return data;
  }

  Future<List<dynamic>> listMembers() async {
    final res = await _request(method: 'GET', path: '/members?limit=50');
    return (res['data'] as List<dynamic>?) ?? const [];
  }

  Future<List<dynamic>> listAttendance() async {
    final res = await _request(method: 'GET', path: '/attendance?limit=25');
    return (res['data'] as List<dynamic>?) ?? const [];
  }

  Future<Map<String, dynamic>> _request({
    required String method,
    required String path,
    Map<String, dynamic>? body,
    bool skipAuth = false,
  }) async {
    final client = HttpClient();
    client.connectionTimeout = const Duration(seconds: 6);
    try {
      final uri = Uri.parse('$baseUrl$path');
      final request = await client.openUrl(method, uri);
      request.headers.set(HttpHeaders.contentTypeHeader, 'application/json');
      if (!skipAuth && accessToken != null) {
        request.headers.set(HttpHeaders.authorizationHeader, 'Bearer $accessToken');
      }
      if (!skipAuth && activeTenantId != null) {
        request.headers.set('x-tenant-id', activeTenantId!);
      }
      if (body != null) {
        request.write(jsonEncode(body));
      }
      final response = await request.close();
      final rawBody = await response.transform(utf8.decoder).join();
      final decoded = rawBody.isNotEmpty
          ? jsonDecode(rawBody) as Map<String, dynamic>
          : <String, dynamic>{};
      if (response.statusCode >= 400 || decoded['success'] == false) {
        throw FitFlowTrainerApiException(
          (decoded['message'] as String?) ?? 'Request failed (${response.statusCode})',
          statusCode: response.statusCode,
        );
      }
      return decoded;
    } on SocketException catch (e) {
      throw FitFlowTrainerApiException(
        'Backend unreachable: ${e.message}',
        isNetworkError: true,
      );
    } on HttpException catch (e) {
      throw FitFlowTrainerApiException(
        'HTTP error: ${e.message}',
        isNetworkError: true,
      );
    } finally {
      client.close(force: true);
    }
  }
}
