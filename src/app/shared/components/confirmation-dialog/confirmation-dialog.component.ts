import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmationDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
}

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [MatButtonModule, MatDialogModule, MatIconModule],
  template: `<div class="dialog-icon" [class.destructive]="data.destructive"><mat-icon>{{ data.destructive ? 'delete_outline' : 'help_outline' }}</mat-icon></div><h2 mat-dialog-title>{{ data.title }}</h2><mat-dialog-content><p>{{ data.message }}</p></mat-dialog-content><mat-dialog-actions align="end"><button mat-button [mat-dialog-close]="false">Cancel</button><button mat-flat-button [color]="data.destructive ? 'warn' : 'primary'" [mat-dialog-close]="true">{{ data.confirmLabel ?? 'Confirm' }}</button></mat-dialog-actions>`,
  styles: [`.dialog-icon{display:grid;place-items:center;width:2.7rem;height:2.7rem;margin:1.1rem 1.5rem 0;border-radius:.8rem;background:#fff0ee;color:#b42318}.dialog-icon:not(.destructive){background:#eef6f3;color:#08785d}h2{margin-top:.6rem}p{color:#667085;line-height:1.55}mat-dialog-actions{padding:0 1.5rem 1.2rem}`],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmationDialogComponent {
  readonly data = inject<ConfirmationDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<ConfirmationDialogComponent, boolean>);
}
