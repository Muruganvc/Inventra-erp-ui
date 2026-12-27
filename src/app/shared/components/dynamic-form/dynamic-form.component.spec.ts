import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { DynamicFormComponent } from './dynamic-form.component';
import { DynamicFormField, DynamicFormOption } from './dynamic-form.models';
import { TEN_DIGIT_PHONE_NUMBER_PATTERN } from '../../utils/phone-number';

@Component({
  standalone: true,
  imports: [DynamicFormComponent],
  template: '<app-dynamic-form [fields]="fields"><div payment-summary>Bill amount</div></app-dynamic-form>',
})
class PaymentSummaryHostComponent {
  readonly fields: readonly DynamicFormField[] = [];
}

describe('DynamicFormComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DynamicFormComponent, PaymentSummaryHostComponent] }).compileComponents();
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

  it('clears dependent fields when their parent value changes', () => {
    const fixture = TestBed.createComponent(DynamicFormComponent);
    const valueChanged = vi.fn();
    fixture.componentRef.setInput('fields', [
      { name: 'customerId', label: 'Customer', type: 'select', row: 1, columns: 2, columnSpan: 1, clearOnChange: ['salesId'] },
      { name: 'salesId', label: 'Invoice', type: 'autocomplete', row: 1, columns: 2, columnSpan: 1 },
    ]);
    fixture.detectChanges();
    fixture.componentInstance.valueChanged.subscribe(valueChanged);
    fixture.componentInstance.form.controls['salesId'].setValue(10);
    fixture.componentInstance.form.controls['customerId'].setValue(2);

    expect(fixture.componentInstance.form.controls['salesId'].value).toBeNull();
    expect(valueChanged).toHaveBeenLastCalledWith({ customerId: 2, salesId: null });
    fixture.destroy();
  });

  it('projects payment summary content into the form action row', () => {
    const fixture = TestBed.createComponent(PaymentSummaryHostComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.form-actions [payment-summary]')?.textContent).toContain('Bill amount');
    fixture.destroy();
  });

  it('displays an autocomplete option label while retaining its option value', () => {
    const fixture = TestBed.createComponent(DynamicFormComponent);
    const options: readonly DynamicFormOption[] = [{ label: 'Copper wire', value: 'product-id' }];

    expect(fixture.componentInstance.displayOption(options)('product-id')).toBe('Copper wire');
    fixture.destroy();
  });

  it('filters searchable autocomplete options by label', () => {
    const fixture = TestBed.createComponent(DynamicFormComponent);
    const field: DynamicFormField = {
      name: 'customerId',
      label: 'Customer',
      type: 'autocomplete',
      searchable: true,
      row: 1,
      columns: 1,
      columnSpan: 1,
    };
    const options: readonly DynamicFormOption[] = [
      { label: 'Murugan', value: 1 },
      { label: 'Murugan Chidambaram', value: 2 },
      { label: 'Other Customer', value: 3 },
    ];

    expect(fixture.componentInstance.filterOptions(field, options, 'chid')).toEqual([options[1]]);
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
