import { Component } from '@angular/core';
import { MatAnchor } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { EmptyState } from '../../shared/ui/empty-state';

@Component({
  selector: 'ts-not-found-page',
  imports: [EmptyState, MatAnchor, RouterLink],
  template: `
    <h1 class="sr-only">Page not found</h1>
    <ts-empty-state class="mx-auto max-w-xl" icon="explore_off" title="Page not found" message="The page you're looking for doesn't exist.">
      <a mat-flat-button routerLink="/">Go home</a>
    </ts-empty-state>
  `,
})
export class NotFoundPage {}
