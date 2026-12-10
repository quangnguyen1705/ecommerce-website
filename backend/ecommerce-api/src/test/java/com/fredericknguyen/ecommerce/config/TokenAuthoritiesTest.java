package com.fredericknguyen.ecommerce.config;

import org.junit.jupiter.api.Test;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

class TokenAuthoritiesTest {
    private static List<String> authorities(Jwt jwt) {
        return new TokenAuthorities().convert(jwt).stream().map(GrantedAuthority::getAuthority).collect(Collectors.toList());
    }

    private static Jwt.Builder token() {
        return Jwt.withTokenValue("t").header("alg", "RS256").subject("auth0|demo")
            .issuedAt(Instant.now()).expiresAt(Instant.now().plusSeconds(60));
    }

    @Test
    void keepsScopesSoCheckoutStillNeedsOpenid() {
        assertThat(authorities(token().claim("scope", "openid profile email").build()))
            .containsExactlyInAnyOrder("SCOPE_openid", "SCOPE_profile", "SCOPE_email");
    }

    @Test
    void mapsAuth0PermissionsForFutureRoles() {
        Jwt jwt = token().claim("scope", "openid").claim("permissions", List.of("read:reports", "read:reports", " ")).build();
        assertThat(authorities(jwt)).containsExactlyInAnyOrder("SCOPE_openid", "PERM_read:reports");
    }

    @Test
    void customerTokenWithoutPermissionsGetsOnlyScopes() {
        assertThat(authorities(token().claim("scope", "openid").build())).containsExactly("SCOPE_openid");
    }
}
