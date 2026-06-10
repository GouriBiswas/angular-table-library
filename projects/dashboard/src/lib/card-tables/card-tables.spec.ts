import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardTables } from './card-tables';

describe('CardTables', () => {
  let component: CardTables;
  let fixture: ComponentFixture<CardTables>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardTables]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardTables);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
