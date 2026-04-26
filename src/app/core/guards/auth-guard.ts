import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';
import { map, take } from 'rxjs';

export const AuthGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const allowedRoles = route.data?.['allowedRoles'] as string[] | undefined;

  return authService.currentUser$.pipe(
    take(1),
    map(user => {
      if (!user) {
        return router.createUrlTree(['/login']);
      }

      if (allowedRoles?.length) {
        const normalizedRole = user.roleType?.toUpperCase?.();
        const isAllowed = allowedRoles.some((role) => role.toUpperCase() === normalizedRole);

        if (!isAllowed) {
          return router.createUrlTree(['/']);
        }
      }

      return true;
    })
  );
};
