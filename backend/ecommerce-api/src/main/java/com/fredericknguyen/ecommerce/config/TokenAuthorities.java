package com.fredericknguyen.ecommerce.config;

import org.springframework.core.convert.converter.Converter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/**
 * Authorities from an access token: SCOPE_x for each OAuth scope (as before) and PERM_x for each
 * Auth0 RBAC permission in the "permissions" claim, e.g. PERM_read:reports for a future analyst role.
 */
public class TokenAuthorities implements Converter<Jwt, Collection<GrantedAuthority>> {
    static final String PERMISSIONS_CLAIM = "permissions";
    private static final int MAX_PERMISSIONS = 100;
    private final JwtGrantedAuthoritiesConverter scopes = new JwtGrantedAuthoritiesConverter();

    @Override
    public Collection<GrantedAuthority> convert(Jwt jwt) {
        List<GrantedAuthority> authorities = new ArrayList<>(scopes.convert(jwt));
        List<String> permissions = jwt.getClaimAsStringList(PERMISSIONS_CLAIM);
        if (permissions != null) {
            permissions.stream()
                .filter(p -> p != null && !p.isBlank() && p.length() <= 100)
                .distinct().limit(MAX_PERMISSIONS)
                .forEach(p -> authorities.add(new SimpleGrantedAuthority("PERM_" + p)));
        }
        return authorities;
    }
}
