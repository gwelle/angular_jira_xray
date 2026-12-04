export interface ResendResponse {
    resend: 'handled' | 'success' | 'many_too_requests' | 'error';
}