import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { FinanceStateService } from './finance-state.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.isAuthenticated()
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

export const returningUserGuard: CanActivateFn = async (route) => {
  const auth = inject(AuthService);
  const finance = inject(FinanceStateService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return true;
  }

  if (route.queryParamMap.has('editIncome')) {
    return true;
  }

  await finance.load();
  return finance.monthlyIncome() !== 0 && finance.expenses().length > 0
    ? router.createUrlTree(['/analysis'])
    : true;
};
