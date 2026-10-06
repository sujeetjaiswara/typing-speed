import { Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialogActions, MatDialogClose, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';

@Component({
  selector: 'ts-clear-history-dialog',
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose, MatButton],
  template: `
    <h2 mat-dialog-title>Clear history?</h2>
    <mat-dialog-content>All saved results on this device will be deleted. This can't be undone.</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" [mat-dialog-close]="false" cdkFocusInitial>Cancel</button>
      <button mat-flat-button class="ts-danger" type="button" [mat-dialog-close]="true">Clear history</button>
    </mat-dialog-actions>
  `,
})
export class ClearHistoryDialog {}
