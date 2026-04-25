import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class HomeStateService {
  public products: any[] = [];
  public currentPage: number = 0;
  public totalPages: number = 0;
  public selectedCategoryId: any = 'All';
  public selectedSort: string = 'default';
  public scrollPosition: number = 0;
}
