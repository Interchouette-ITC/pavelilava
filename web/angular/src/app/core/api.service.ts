import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { Artwork, Collection, PublicSettings, Slide } from './models';

export interface InquiryResponse {
  ok: boolean;
  id?: string;
  referenceCode: string;
  emailStatus?: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private settings$?: Observable<PublicSettings>;

  getCollections(): Observable<Collection[]> {
    return this.http.get<Collection[]>('/api/collections');
  }

  getArtworks(filters?: { collection?: string; forSale?: boolean; availability?: string }): Observable<Artwork[]> {
    let params = new HttpParams();
    if (filters?.collection) params = params.set('collection', filters.collection);
    if (filters?.forSale) params = params.set('for_sale', 'true');
    if (filters?.availability) params = params.set('availability', filters.availability);
    return this.http.get<Artwork[]>('/api/artworks', { params });
  }

  getArtwork(slug: string): Observable<Artwork> {
    return this.http.get<Artwork>(`/api/artworks/${encodeURIComponent(slug)}`);
  }

  getSlides(): Observable<Slide[]> {
    return this.http.get<Slide[]>('/api/slides');
  }

  getPublicSettings(): Observable<PublicSettings> {
    if (!this.settings$) {
      this.settings$ = this.http.get<PublicSettings>('/api/settings/public').pipe(shareReplay(1));
    }
    return this.settings$;
  }

  submitInquiryJson(payload: Record<string, unknown>): Observable<InquiryResponse> {
    return this.http.post<InquiryResponse>('/api/inquiries', payload);
  }

  submitInquiryMultipart(form: FormData): Observable<InquiryResponse> {
    return this.http.post<InquiryResponse>('/api/inquiries', form);
  }
}
