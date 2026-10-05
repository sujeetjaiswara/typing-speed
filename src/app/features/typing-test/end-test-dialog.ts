import { Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialogActions, MatDialogClose, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';

/** Confirms abandoning a running test (PRD §8 Aborted). Closes with `true` to end. */
@Component({
  selector: 'ts-end-test-dialog',
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose, MatButton],
  template: `
    <h2 mat-dialog-title>End this test?</h2>
    <mat-dialog-content>Your current progress will not be saved.</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" [mat-dialog-close]="false" cdkFocusInitial>Continue</button>
      <button mat-flat-button type="button" [mat-dialog-close]="true">End test</button>
    </mat-dialog-actions>
  `,
})
export class EndTestDialog {}
