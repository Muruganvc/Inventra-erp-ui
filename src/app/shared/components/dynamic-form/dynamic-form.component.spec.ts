import { TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { DynamicFormComponent } from './dynamic-form.component';
import { DynamicFormField, DynamicFormOption } from './dynamic-form.models';
import { TEN_DIGIT_PHONE_NUMBER_PATTERN } from '../../utils/phone-number';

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

  it('renders telephone fields as numeric inputs limited to ten digits', () => {
    const fixture = TestBed.createComponent(DynamicFormComponent);
    fixture.componentRef.setInput('fields', [
      {
        name: 'phone',
        label: 'Phone',
        type: 'tel',
        row: 1,
        columns: 1,
        columnSpan: 1,
        validators: [Validators.pattern(TEN_DIGIT_PHONE_NUMBER_PATTERN)],
      },
    ]);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input[type="tel"]') as HTMLInputElement;
    expect(input.maxLength).toBe(10);
    expect(input.inputMode).toBe('numeric');
    fixture.componentInstance.form.controls['phone'].setValue('123456789');
    expect(fixture.componentInstance.form.controls['phone'].invalid).toBe(true);

    fixture.componentInstance.form.controls['phone'].setValue('0123456789');
    expect(fixture.componentInstance.form.controls['phone'].valid).toBe(true);
    fixture.componentInstance.form.controls['phone'].setValue('123456789a');
    expect(fixture.componentInstance.form.controls['phone'].invalid).toBe(true);
    fixture.destroy();
  });
});
