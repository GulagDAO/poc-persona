import Map "mo:core/Map";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import Migration "migration";

(with migration = Migration.run)
actor {
  type UserProfile = {
    name : Text;
  };

  type PrincipalAddress = Principal;
  type Transaction = {
    from : ?PrincipalAddress;
    to : ?PrincipalAddress;
    amount : Nat;
    timestamp : Int;
  };

  type Wallet = {
    id : Text;
    balance : Nat;
    walletType : WalletType;
  };

  type WalletType = {
    #PayokWallet;
    #ICPWallet;
    #GulagWallet;
  };

  type PersonaMetadata = {
    loreName : Text;
    participationLevel : Text;
    dateRecruited : Int;
  };

  type Persona = {
    internetIdentity : Principal;
    payokWallet : Wallet;
    icpWallet : Wallet;
    gulagWallet : Wallet;
    metadata : PersonaMetadata;
    confirmed : Bool;
  };

  module Persona {
    public func compare(persona1 : Persona, persona2 : Persona) : Order.Order {
      switch (persona1.metadata.loreName.compare(persona2.metadata.loreName)) {
        case (#equal) {
          Int.compare(persona1.metadata.dateRecruited, persona2.metadata.dateRecruited);
        };
        case (order) { order };
      };
    };
  };

  let personas = Map.empty<Principal, Persona>();

  let currentTransaction = List.empty<Transaction>();
  let personaTransactionHistory = Map.empty<Principal, List.List<Transaction>>();

  let accessControlState = AccessControl.initState();

  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  let personaCounter = Map.empty<Principal, Nat>();

  public shared ({ caller }) func createPersona(loreName : Text) : async Persona {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create a persona");
    };

    switch (personas.get(caller)) {
      case (?_) { Runtime.trap("Personal already exists") };
      case (null) {};
    };

    let participationLevel = "Raw Recruit";
    let dateRecruited = Time.now();

    let payokWallet = {
      id = generateWalletId(#PayokWallet, caller);
      balance = 1000;
      walletType = #PayokWallet;
    };

    let icpWallet = {
      id = generateWalletId(#ICPWallet, caller);
      balance = 100;
      walletType = #ICPWallet;
    };

    let gulagWallet = {
      id = generateWalletId(#GulagWallet, caller);
      balance = 1_000_000;
      walletType = #GulagWallet;
    };

    let metadata = {
      loreName;
      participationLevel;
      dateRecruited;
    };

    let persona = {
      internetIdentity = caller;
      payokWallet;
      icpWallet;
      gulagWallet;
      metadata;
      confirmed = false;
    };

    personas.add(caller, persona);

    let count = switch (personaCounter.get(caller)) {
      case (null) { 1 };
      case (?currentCount) { currentCount + 1 };
    };
    personaCounter.add(caller, count);

    persona;
  };

  func generateWalletId(walletType : WalletType, personaId : Principal) : Text {
    let prefix = switch (walletType) {
      case (#PayokWallet) { "PW" };
      case (#ICPWallet) { "ICP" };
      case (#GulagWallet) { "GULAG" };
    };
    let personaIdHex = personaId.toText();

    let count = switch (personaCounter.get(personaId)) {
      case (null) { 0 };
      case (?currentCount) { currentCount };
    };

    let counter = count + 1;

    prefix # "_" # personaIdHex # "_" # counter.toText();
  };

  public shared ({ caller }) func confirmPersona() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can confirm personas");
    };

    let persona = switch (personas.get(caller)) {
      case (null) { Runtime.trap("Persona not found for the caller") };
      case (?persona) { persona };
    };

    if (persona.confirmed) {
      Runtime.trap("Persona is already confirmed");
    };

    let updatedPersona = {
      internetIdentity = persona.internetIdentity;
      payokWallet = persona.payokWallet;
      icpWallet = persona.icpWallet;
      gulagWallet = persona.gulagWallet;
      metadata = persona.metadata;
      confirmed = true;
    };

    personas.add(caller, updatedPersona);
  };

  public query ({ caller }) func getCallerPersona() : async Persona {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get persona details");
    };
    switch (personas.get(caller)) {
      case (null) { Runtime.trap("Personal not found for the caller: " # caller.toText()) };
      case (?persona) { persona };
    };
  };

  public query ({ caller }) func getPersona(user : Principal) : async Persona {
    if (not AccessControl.isAdmin(accessControlState, caller) and (caller != user)) {
      Runtime.trap("Unauthorized: Only admins can view other users' personas");
    };

    switch (personas.get(user)) {
      case (null) { Runtime.trap("Personal not found for user") };
      case (?persona) { persona };
    };
  };

  public query ({ caller }) func getAllPersonas() : async [Persona] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can fetch all personas");
    };
    personas.values().toArray().sort();
  };

  public query ({ caller }) func getWallet(pid : Principal, walletType : WalletType) : async Wallet {
    if (caller != pid and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own wallet");
    };

    let persona = switch (personas.get(pid)) {
      case (null) { Runtime.trap("Personal not found for pid " # pid.toText()) };
      case (?persona) { persona };
    };

    switch (walletType) {
      case (#PayokWallet) { persona.payokWallet };
      case (#ICPWallet) { persona.icpWallet };
      case (#GulagWallet) { persona.gulagWallet };
    };
  };

  public shared ({ caller }) func transfer(amount : Nat, walletType : WalletType, to : ?PrincipalAddress) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform transfers");
    };

    let persona = switch (personas.get(caller)) {
      case (null) { Runtime.trap("Persona not found for the caller") };
      case (?persona) { persona };
    };

    if (amount == 0) {
      Runtime.trap("Unable to transfer 0 tokens, you broke the whole thing.");
    };

    let senderWallet = switch (walletType) {
      case (#PayokWallet) { persona.payokWallet };
      case (#ICPWallet) { persona.icpWallet };
      case (#GulagWallet) { persona.gulagWallet };
    };

    if (senderWallet.balance < amount) {
      Runtime.trap("Insufficient balance for the transaction");
    };

    switch (to) {
      case (null) {
        ignore generateWalletId(walletType, caller);
        let updatedWallet = {
          id = senderWallet.id;
          balance = senderWallet.balance - amount;
          walletType = senderWallet.walletType;
        };
        let depositTransaction = {
          from = ?caller;
          to = null;
          amount;
          timestamp = Time.now();
        };
        currentTransaction.add(depositTransaction);

        let transactions = switch (personaTransactionHistory.get(caller)) {
          case (null) { List.empty<Transaction>() };
          case (?existingTransactions) { existingTransactions };
        };
        transactions.add(depositTransaction);

        personaTransactionHistory.add(caller, transactions);

        let updatedPersonaList = updateWalletBalance(persona, updatedWallet);
        for (updatedPersona in updatedPersonaList.reverse().values()) {
          personas.add(caller, updatedPersona);
        };
      };
      case (?toAddress) {
        let updatedWallet = {
          id = senderWallet.id;
          balance = senderWallet.balance - amount;
          walletType = senderWallet.walletType;
        };
        let transferTransaction = {
          from = ?caller;
          to = ?toAddress;
          amount;
          timestamp = Time.now();
        };
        currentTransaction.add(transferTransaction);

        let transactions = switch (personaTransactionHistory.get(caller)) {
          case (null) { List.empty<Transaction>() };
          case (?existingTransactions) { existingTransactions };
        };
        transactions.add(transferTransaction);

        personaTransactionHistory.add(caller, transactions);

        let updatedPersonaList = updateWalletBalance(persona, updatedWallet);
        for (updatedPersona in updatedPersonaList.reverse().values()) {
          personas.add(caller, updatedPersona);
        };
      };
    };
  };

  func updateWalletBalance(persona : Persona, updatedWallet : Wallet) : List.List<Persona> {
    let updatedPersona = {
      internetIdentity = persona.internetIdentity;
      payokWallet = if (updatedWallet.walletType == #PayokWallet) {
        updatedWallet;
      } else {
        persona.payokWallet;
      };
      icpWallet = if (updatedWallet.walletType == #ICPWallet) {
        updatedWallet;
      } else {
        persona.icpWallet;
      };
      gulagWallet = if (updatedWallet.walletType == #GulagWallet) {
        updatedWallet;
      } else {
        persona.gulagWallet;
      };
      metadata = persona.metadata;
      confirmed = persona.confirmed;
    };
    let sortedPersonas = List.empty<Persona>();
    sortedPersonas.add(updatedPersona);
    sortedPersonas;
  };

  public query ({ caller }) func getTransactionHistory(pid : Principal) : async [Transaction] {
    if (caller != pid and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own transaction history");
    };

    let transactions = switch (personaTransactionHistory.get(pid)) {
      case (null) { Runtime.trap("Transaction history not found for pid " # pid.toText()) };
      case (?transactions) { transactions };
    };
    transactions.toArray().reverse();
  };

  public query ({ caller }) func getAllBalances(pid : Principal) : async {
    payokWalletBalance : Nat;
    icpWalletBalance : Nat;
    gulagWalletBalance : Nat;
  } {
    if (caller != pid and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own balances");
    };

    let persona = switch (personas.get(pid)) {
      case (null) { Runtime.trap("Persona not found for pid " # pid.toText()) };
      case (?persona) { persona };
    };

    {
      payokWalletBalance = persona.payokWallet.balance;
      icpWalletBalance = persona.icpWallet.balance;
      gulagWalletBalance = persona.gulagWallet.balance;
    };
  };
};
