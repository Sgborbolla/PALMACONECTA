<?php
declare(strict_types=1);

/**
 * Configuración inicial de administradores fundadores de Palma Conecta.
 *
 * IMPORTANTE:
 * - No contiene contraseñas ni credenciales.
 * - No implementa autenticación, sesiones ni login.
 * - Los administradores no pueden registrarse públicamente.
 * - Esta configuración debe usarse solo en lógica interna/administrativa futura.
 */

return [
    'founders' => [
        [
            'id' => 'admin-founder-001',
            'username' => 'Sborbolla',
            'display_name' => 'Sborbolla',
            'role' => 'ADMIN',
            'is_founder' => true,
            'is_primary_admin' => true,
            'status' => 'pending_secure_setup',
            'permissions' => ['*'],
            'permissions_scope' => 'full',
            'authority_level' => 'equal_primary',
            'can_manage_system' => true,
            'credentials_configured' => false,
        ],
        [
            'id' => 'admin-founder-002',
            'username' => 'Freeman',
            'display_name' => 'Freeman',
            'role' => 'ADMIN',
            'is_founder' => true,
            'is_primary_admin' => true,
            'status' => 'pending_secure_setup',
            'permissions' => ['*'],
            'permissions_scope' => 'full',
            'authority_level' => 'equal_primary',
            'can_manage_system' => true,
            'credentials_configured' => false,
        ],
    ],
    'security_notes' => [
        'public_registration_admin' => false,
        'authentication_implemented' => false,
        'passwords_stored' => false,
        'requires_secure_credentials_before_activation' => true,
    ],
];
