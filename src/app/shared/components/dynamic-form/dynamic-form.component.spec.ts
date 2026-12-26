import { TestBed } from '@angular/core/testing';
import { DynamicFormComponent } from './dynamic-form.component';
import { DynamicFormField, DynamicFormOption } from './dynamic-form.models';

describe('DynamicFormComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DynamicFormComponent] }).compileComponents();
  });

  it('reconciles controls when its field definitions change', () => {
    const fixture = TestBed.createComponent(DynamicFormComponent);
    const firstFields: DynamicFormField[] = [
      { name: 'companyName', label: 'Company name', type: 'text', row: 1, columns: 2, columnSpan: 1 },
      { name: 'contactNumber', label: 'Contact number', type: 'text', row: 1, columns: 2, columnSpan: 1 },
    ];
    const nextFields: DynamicFormField[] = [
      { name: 'abbreviation', label: 'Abbreviation', type: 'text', row: 1, columns: 2, columnSpan: 1 },
      { name: 'decimalPlaces', label: 'Decimal places', type: 'number', row: 1, columns: 2, columnSpan: 1 },
    ];

    fixture.componentRef.setInput('fields', firstFields);
    fixture.detectChanges();
    fixture.componentRef.setInput('fields', nextFields);
    fixture.detectChanges();

    expect(fixture.componentInstance.form.contains('companyName')).toBe(false);
    expect(fixture.componentInstance.form.contains('contactNumber')).toBe(false);
    expect(fixture.componentInstance.form.contains('abbreviation')).toBe(true);
    expect(fixture.componentInstance.form.contains('decimalPlaces')).toBe(true);
    fixture.destroy();
  });

  it('displays an autocomplete option label while retaining its option value', () => {
    const fixture = TestBed.createComponent(DynamicFormComponent);
    const options: readonly DynamicFormOption[] = [{ label: 'Copper wire', value: 'product-id' }];

    expect(fixture.componentInstance.displayOption(options)('product-id')).toBe('Copper wire');
    fixture.destroy();
  });

  it('starts numeric controls empty when no default is specified', () => {
    const fixture = TestBed.createComponent(DynamicFormComponent);
    fixture.componentRef.setInput('fields', [
      { name: 'decimalPlaces', label: 'Decimal places', type: 'number', row: 1, columns: 1, columnSpan: 1 },
    ]);
    fixture.detectChanges();

    expect(fixture.componentInstance.form.controls['decimalPlaces'].value).toBeNull();
    expect((fixture.nativeElement.querySelector('input[type="number"]') as HTMLInputElement).value).toBe('');
    fixture.destroy();
  });
});
