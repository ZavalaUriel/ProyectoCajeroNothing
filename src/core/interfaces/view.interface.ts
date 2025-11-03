export interface IAccountView {
  displaySuccess(message: string): void;
  displayError(message: string): void;
  displayBalance(balance: number): void;
  showLoading(loading: boolean): void;
}
