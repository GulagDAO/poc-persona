import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Int "mo:core/Int";

module {
  type OldWallet = {
    id : Text;
    balance : Nat;
    walletType : OldWalletType;
  };

  type OldWalletType = {
    #PayokWallet;
    #ICPWallet;
  };

  type NewWallet = {
    id : Text;
    balance : Nat;
    walletType : NewWalletType;
  };

  type NewWalletType = {
    #PayokWallet;
    #ICPWallet;
    #GulagWallet;
  };

  type PersonaMetadata = {
    loreName : Text;
    participationLevel : Text;
    dateRecruited : Int;
  };

  type OldPersona = {
    internetIdentity : Principal;
    payokWallet : OldWallet;
    icpWallet : OldWallet;
    metadata : PersonaMetadata;
    confirmed : Bool;
  };

  type NewPersona = {
    internetIdentity : Principal;
    payokWallet : NewWallet;
    icpWallet : NewWallet;
    gulagWallet : NewWallet;
    metadata : PersonaMetadata;
    confirmed : Bool;
  };

  type PrincipalAddress = Principal;
  type Transaction = {
    from : ?PrincipalAddress;
    to : ?PrincipalAddress;
    amount : Nat;
    timestamp : Int;
  };

  type OldActor = {
    personas : Map.Map<Principal, OldPersona>;
    currentTransaction : List.List<Transaction>;
    personaTransactionHistory : Map.Map<Principal, List.List<Transaction>>;
  };

  type NewActor = {
    personas : Map.Map<Principal, NewPersona>;
    currentTransaction : List.List<Transaction>;
    personaTransactionHistory : Map.Map<Principal, List.List<Transaction>>;
  };

  public func run(old : OldActor) : NewActor {
    let newPersonas = old.personas.map<Principal, OldPersona, NewPersona>(
      func(_p, oldPersona) {
        { oldPersona with
          payokWallet = { oldPersona.payokWallet with walletType = #PayokWallet };
          icpWallet = { oldPersona.icpWallet with walletType = #ICPWallet };
          gulagWallet = {
            id = "Gulag Wallet";
            balance = 1_000_000;
            walletType = #GulagWallet;
          };
        };
      }
    );
    { old with personas = newPersonas };
  };
};
