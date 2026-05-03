import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const ShopperOnlyGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAdmin()) {
    return router.createUrlTree(['/admin']);
  }

  if (authService.isCorporateUser()) {
    return router.createUrlTree(['/corporate']);
  }

  return true;
};
