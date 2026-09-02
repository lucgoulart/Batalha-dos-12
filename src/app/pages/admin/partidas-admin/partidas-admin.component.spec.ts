import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartidasAdminComponent } from './partidas-admin.component';

describe('PartidasAdminComponent', () => {
  let component: PartidasAdminComponent;
  let fixture: ComponentFixture<PartidasAdminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PartidasAdminComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PartidasAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
